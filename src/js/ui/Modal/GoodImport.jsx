import React from "react";

import "../../../css/Components/Modal/Good.css"

import { Artifact } from "../../classes/Artifact";
import { ControlsBar, ControlsBarDivider } from "../Components/ControlsBar";
import { DialogContainer } from "../Components/Dialog/Container";
import { Checkbox, FileInput, TextInput } from "../Components/Inputs/Input";
import { ImporterGood } from "../../classes/Importer/Good";
import { Lang } from "../Lang";
import { Modal } from "../Modal";
import { planArtifactImport, prepareGoodImportAdded } from "../../classes/Importer/Good";
import { RoundButton, TitledButton } from "../Components/Inputs/Buttons";
import { Dropdown } from "../Components/Inputs/Dropdown";

let lang = new Lang();

const IMPORT_MESSAGES = {
    eng: {
        skipped: 'Skipped (unsupported or invalid)',
        partial: 'Some artifacts were skipped. Unsupported sets or invalid values cannot be used in calculations.',
        empty: 'No usable artifacts were found in this file.',
        missingDisabled: 'Removing missing items is unavailable when some imported artifacts were skipped.',
    },
    rus: {
        skipped: 'Пропущено (неподдерживаемые или ошибочные)',
        partial: 'Некоторые артефакты пропущены. Неподдерживаемые наборы и ошибочные значения не используются в расчётах.',
        empty: 'В файле нет артефактов, доступных для импорта.',
        missingDisabled: 'Удаление отсутствующих предметов недоступно, если часть артефактов пропущена.',
    },
    kor: {
        skipped: '제외된 항목 (미지원·오류)',
        partial: '일부 성유물을 제외했어요. 지원하지 않는 세트나 잘못된 수치는 계산에 반영되지 않아요.',
        empty: '이 파일에 가져올 수 있는 성유물이 없어요.',
        missingDisabled: '제외된 성유물이 있어 기존 목록에서 누락된 항목을 삭제할 수 없어요.',
    },
};

function importMessage(key) {
    return (IMPORT_MESSAGES[lang.getLang()] || IMPORT_MESSAGES.eng)[key];
}

export { prepareGoodImportAdded };

export class GoodImportModal extends Modal {
    createContent() {
        return (
            <GoodImportComponent
                ref={(obj) => this.modal = obj}
                app={this.app}
                storage={this.app.storage.artifacts}
            />
        );
    }
}

export class GoodImportComponent extends React.Component {
    constructor(props) {
        super(props);

        this.state = {
            isVisible: false,
            canImport: false,
            actionAdd: true,
            actionUpdate: true,
            actionMissing: false,
            applyLocks: false,
            groupNames: [""],
            manualGroupName: "",
            goodText: "",
            statusText: "",
            count: "-",
            skippedCount: 0,
        };

        this.resetItems();
    }

    show() {
        this.resetItems();

        this.setState({
            isVisible: true,
            goodText: "",
            statusText: "",
            count: "-",
            canImport: false,
            skippedCount: 0,
            actionMissing: false,
        });
    }

    handleClose() {
        this.setState({isVisible: false});
    }

    handleSelectFile(e) {
        let input = e.target;
        let file = input.files[0];
        if (!file) return;

        let reader = new FileReader();
        reader.onload = () => {
            this.setState({goodText: reader.result});
            this.processText(reader.result);
            input.value = null;
        };
        reader.onerror = () => this.processText('');
        reader.readAsText(file);
    }

    handleChangeText(value) {
        this.setState({goodText: value});
        this.processText(value);
    }

    handleAdd(value) {
        this.setState({actionAdd: value});
    }

    handleActionUpdate(value) {
        this.setState({actionUpdate: value});
    }

    handleActionMissing(value) {
        this.setState({actionMissing: this.state.skippedCount ? false : value});
    }

    handleApplyLocks(value) {
        this.setState({applyLocks: value});
    }

    handleGroupName(items) {
        let result = items.map((i) => {return i.value;});
        if (result.length == 0) {
            result = [""];
        }

        this.setState({groupNames: result});
    }

    handleCreateGroup() {
        UI.PromptWindow.show('rotation_view.enter_value', "", (text) => {
            text = Artifact.trimGroupName(text);
            if (text) {
                let names = this.state.groupNames;
                names.push(text);

                this.setState({
                    groupName: names,
                    manualGroupName: text,
                });
            }
        });
    }

    handleConfirm() {
        if (!this.state.canImport) { return; }

        if (this.state.actionUpdate) {
            this.props.storage.updateMetadata(this.items.updated);
        }

        if (this.state.actionAdd) {
            prepareGoodImportAdded(this.items.added, {
                applyLocks: this.state.applyLocks,
                groupNames: this.state.groupNames,
            });
            this.props.storage.addArtifacts(this.items.added);
        }

        if (this.state.actionMissing && !this.state.skippedCount) {
            for (let artifact of this.items.missing) {
                this.props.storage.deleteByHash(artifact.getHash());
            }
        }

        this.props.app.refresh({objects: ['storage.artifacts']});
        this.handleClose();
    }

    processText(text) {
        let importer = new ImporterGood();
        let result = importer.process(text);

        if (result.code) {
            this.resetItems();
            this.setState({
                count: "-",
                canImport: false,
                statusText: lang.get('good_import.status_error_' + result.code),
                skippedCount: 0,
                actionMissing: false,
            });
        } else {
            this.refreshItemsList(result);
        }
    }

    resetItems() {
        this.items = {
            added: [],
            updated: [],
            matched: [],
            missing: [],
        };
    }

    refreshItemsList(result) {
        this.items = planArtifactImport(this.props.storage.listArtifacts(), result.items);
        let skippedCount = result.counts.errors;
        let statusText = result.items.length
            ? (skippedCount ? importMessage('partial') : lang.get('good_import.status_error_0'))
            : importMessage('empty');

        this.setState({
            count: result.items.length,
            canImport: result.items.length > 0,
            statusText: statusText,
            skippedCount: skippedCount,
            actionMissing: skippedCount ? false : this.state.actionMissing,
        });
    }

    getArtifactGroups() {
        let groups = this.props.storage.listGroups();
        let result = [];

        for (let item of groups) {
            result.push({
                value: item.value,
                text: item.title,
            });
        }

        if (this.state.manualGroupName) {
            result.push({
                value: this.state.manualGroupName,
                text: this.state.manualGroupName,
            });
        }

        return result;
    }

    render() {
        let groupNames = this.getArtifactGroups();

        return (
            <DialogContainer
                addClass="gi-window-good"
                width={510}
                isVisible={this.state.isVisible}
                title={lang.get('modal_window.good_import')}
                closeCallback={() => this.handleClose()}
            >
                <div className="gi-good-inputs">
                    <FileInput
                        onChange={(e) => this.handleSelectFile(e)}
                    />
                    <div className="resizable">
                        <TextInput
                            value={this.state.goodText}
                            onChange={(value) => {this.handleChangeText(value);}}
                            placeholder={lang.get('good_import.paste_text')}
                        />
                    </div>
                </div>
                <div className="gi-good-result">
                    <div className="gi-good-result-line">
                        <div className="title">{lang.get('good_import.import_status')}</div>
                        <div className="full">{this.state.statusText}</div>
                    </div>

                    <div className="gi-good-result-line">
                        <div className="title">{lang.get('good_import.import_count')}</div>
                        <div className="value">{this.state.count}</div>
                    </div>

                    <div className="gi-good-result-line">
                        <div className="title">{importMessage('skipped')}</div>
                        <div className="value">{this.state.skippedCount}</div>
                    </div>

                    <div className="gi-good-result-line">
                        <div className="title">{lang.get('good_import.import_added')}</div>
                        <div className="value">{this.items.added.length}</div>
                        <div className="full">
                            <Checkbox
                                title={lang.get('good_import.action_added')}
                                checked={this.state.actionAdd}
                                onChange={(checked) => this.handleAdd(checked)}
                            />
                        </div>
                    </div>
                    <div className="">
                        <ControlsBar>
                            <Dropdown
                                barClass="resizable"
                                isMultiple={true}
                                items={groupNames}
                                selected={this.state.groupNames}
                                onChange={(items) => this.handleGroupName(items)}
                            />
                            <RoundButton
                                icon="small-number dots"
                                text="+"
                                onClick={() => this.handleCreateGroup()}
                            />
                        </ControlsBar>
                    </div>
                    <div className="gi-good-result-line">
                        <div className="title">{lang.get('good_import.import_locks')}</div>
                        <div className="value">{this.items.added.filter((item) => item.isLocked()).length}</div>
                        <div className="full">
                            <Checkbox
                                title={lang.get('good_import.action_locks')}
                                checked={this.state.applyLocks}
                                onChange={(checked) => this.handleApplyLocks(checked)}
                            />
                        </div>
                    </div>
                    <div className="gi-good-result-line">
                        <div className="title">{lang.get('good_import.import_updated')}</div>
                        <div className="value">{this.items.updated.length}</div>
                        <div className="full">
                            <Checkbox
                                title={lang.get('good_import.action_updated')}
                                checked={this.state.actionUpdate}
                                onChange={(checked) => this.handleActionUpdate(checked)}
                            />
                        </div>
                    </div>
                    <div className="gi-good-result-line">
                        <div className="title">{lang.get('good_import.import_missing')}</div>
                        <div className="value">{this.items.missing.length}</div>
                        <div className="full">
                            {this.state.skippedCount ? <div>{importMessage('missingDisabled')}</div> : <Checkbox
                                title={lang.get('good_import.action_missing')}
                                checked={this.state.actionMissing}
                                onChange={(checked) => this.handleActionMissing(checked)}
                            />}
                        </div>
                    </div>
                </div>
                <div className="gi-hr" />
                <ControlsBar>
                    <ControlsBarDivider />
                    <TitledButton
                        icon="button-icon-ok"
                        title={lang.get('modal_buttons.confirm')}
                        disabled={!this.state.canImport}
                        onClick={() => this.handleConfirm()}
                    />
                    <TitledButton
                        icon="button-icon-cancel"
                        title={lang.get('modal_buttons.cancel')}
                        onClick={() => this.handleClose()}
                    />
                </ControlsBar>
            </DialogContainer>
        );
    }
}
