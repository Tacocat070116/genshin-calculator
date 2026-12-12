import React from 'react';
import "../../../css/Components/Enka.css";

import { CharacterList } from './Character/List';
import { ControlsBar, ControlsBarDivider } from './ControlsBar';
import { EnkaApi, ENKA_IMPORT_MAX_BYTES } from '../../classes/API/Enka';
import { TitledButton } from './Inputs/Buttons';
import { FullHeight, FullHeightScrollable } from './FullHeight';

export class EnkaApp extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            jsonText: '',
            filename: '',
            isLoading: false,
            error: '',
            hasImported: false,
            characters: [],
            artifacts: [],
            skipped: 0,
        };
        this.api = new EnkaApi();
        this.importRequest = 0;
    }

    componentWillUnmount() {
        this.importRequest++;
    }

    resetPreview() {
        return {error: '', hasImported: false, characters: [], artifacts: [], skipped: 0};
    }

    handleTextChange(text) {
        this.importRequest++;
        this.setState({...this.resetPreview(), jsonText: text, filename: '', isLoading: false});
    }

    async handleFile(event) {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        const request = ++this.importRequest;
        this.setState({...this.resetPreview(), isLoading: true, filename: file.name, jsonText: ''});
        if (file.size > ENKA_IMPORT_MAX_BYTES) {
            this.setState({isLoading: false, error: 'enka_import.error_size'});
            return;
        }
        try {
            const text = await file.text();
            if (request !== this.importRequest) return;
            this.importText(text);
        } catch {
            if (request === this.importRequest) this.setState({isLoading: false, error: 'enka_import.error_read'});
        }
    }

    importText(text = this.state.jsonText) {
        let result;
        try {
            result = this.api.importJSON(text);
        } catch {
            result = {ok: false, error: 'enka_import.error_format'};
        }
        if (!result.ok) {
            this.setState({...this.resetPreview(), isLoading: false, error: result.error});
            return;
        }
        this.setState({
            isLoading: false,
            error: '',
            hasImported: true,
            characters: result.data.characters,
            artifacts: result.data.artifacts,
            skipped: result.skipped,
        });
    }

    render() {
        const lang = UI.Lang;
        const {characters, artifacts, hasImported, isLoading, error, skipped} = this.state;
        return (
            <FullHeight>
                <FullHeightScrollable>
                    <p className="enka-import-note">{lang.get('enka_import.local_note')}</p>
                    <label className="enka-file-label">
                        <span>{lang.get('enka_import.select_json')}</span>
                        <input type="file" accept=".json,application/json" onChange={event => this.handleFile(event)} />
                    </label>
                    <label className="enka-text-label">
                        <span>{lang.get('enka_import.paste_json')}</span>
                        <textarea
                            rows={4}
                            value={this.state.jsonText}
                            placeholder={lang.get('enka_import.json_placeholder')}
                            spellCheck={false}
                            onChange={event => this.handleTextChange(event.target.value)}
                        />
                    </label>
                    <ControlsBar>
                        <TitledButton
                            icon="button-icon-ok"
                            title={lang.get('enka_import.preview_json')}
                            disabled={!this.state.jsonText.trim() || isLoading}
                            onClick={() => this.importText()}
                        />
                        <ControlsBarDivider />
                        <TitledButton
                            icon="button-icon-ok"
                            title={lang.get('good_import.open_window') + ' (GOOD)'}
                            onClick={() => this.props.openGoodImport()}
                        />
                    </ControlsBar>
                    <div role="status" aria-live="polite" className="enka-import-status">
                        {isLoading ? lang.get('enka_import.loading') : ''}
                        {error ? lang.get(error) : ''}
                        {hasImported ? <>
                            {lang.get('enka_import.preview_count')} {characters.length}
                            {this.state.filename ? ' — ' + this.state.filename : ''}
                            {skipped > 0 ? <p>{lang.get('enka_import.skipped_count')} {skipped}</p> : null}
                            {!characters.length ? <p>{lang.get('enka_import.empty_file')}</p> : null}
                        </> : null}
                    </div>
                    <ControlsBar>
                        <TitledButton
                            icon="button-icon-ok"
                            title={lang.get('enka_import.save_all_chars')}
                            disabled={!characters.length || isLoading}
                            onClick={() => this.props.saveAllCharacters(characters)}
                        />
                        <TitledButton
                            icon="button-icon-ok"
                            title={lang.get('enka_import.save_all_arts')}
                            disabled={!artifacts.length || isLoading}
                            onClick={() => this.props.saveAllArtifacts(artifacts)}
                        />
                    </ControlsBar>
                    <div className="gi-hr" />
                    {hasImported && characters.length > 0 ? <CharacterList
                        items={characters}
                        statDetails={true}
                        artifactDetails={true}
                        buttons={[
                            {icon: 'gi-share-overwrite', tooltip: lang.get('enka_import.save_char'), callback: set => this.props.saveCalcSet(set)},
                            {icon: 'gi-share-load', tooltip: lang.get('enka_import.load_char'), callback: set => this.props.applyCalcSet(set)},
                        ]}
                    /> : null}
                </FullHeightScrollable>
            </FullHeight>
        );
    }
}
