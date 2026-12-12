import React from 'react';
import '../../../css/Components/Dialog/Contacts.css';

import { Lang } from '../Lang';
import { NonAppModal } from '../Modal';
import { DialogContainer } from '../Components/Dialog/Container';
import { ControlsBar, ControlsBarDivider } from '../Components/ControlsBar';
import { TitledButton } from '../Components/Inputs/Buttons';

const lang = new Lang();
const upstreamSource = 'https://github.com/EugW/calculator';
const originalSource = 'https://github.com/aspirineilia/genshin_calc_pub';

export class ContactsModal extends NonAppModal {
    createContent() {
        return <ContactsComponent ref={component => this.modal = component} />;
    }
}

class ContactsComponent extends React.Component {
    constructor(props) {
        super(props);
        this.state = {isVisible: false};
    }

    show(opener) {
        this.opener = opener || document.activeElement;
        this.setState({isVisible: true}, () => this.content.querySelector('a').focus());
    }

    handleClose() {
        this.setState({isVisible: false}, () => this.opener?.focus());
    }

    handleKeyDown(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            this.handleClose();
        } else if (event.key === 'Tab') {
            const controls = [...this.content.querySelectorAll('a[href], button')];
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    }

    render() {
        const title = lang.get('modal_window.contacts');
        return (
            <DialogContainer addClass="contacts-modal" width={520} centered
                isVisible={this.state.isVisible} title={title}
                role="dialog" ariaLabel={title} ariaModal={true}
                closeCallback={() => this.handleClose()}>
                <div ref={element => this.content = element} onKeyDown={event => this.handleKeyDown(event)}>
                    <p>{lang.get('static_site.credits')}</p>
                    <p>{lang.get('static_site.data_version')}</p>
                    <div className="contacts-links">
                        <a className="contacts-link" href={upstreamSource} target="_blank" rel="noopener noreferrer">{lang.get('locale_helper.source_upstream')}</a>
                        <a className="contacts-link" href={originalSource} target="_blank" rel="noopener noreferrer">{lang.get('locale_helper.source_original')}</a>
                        <a className="contacts-link" href="./LICENSE.txt" target="_blank" rel="noopener noreferrer">{lang.get('locale_helper.license')}</a>
                        <a className="contacts-link" href="./THIRD_PARTY_NOTICES.txt" target="_blank" rel="noopener noreferrer">{lang.get('locale_helper.third_party')}</a>
                    </div>
                    <p>{lang.get('static_site.services')}</p>
                    <ControlsBar>
                        <ControlsBarDivider />
                        <TitledButton type="button" icon="icon-cancel" title={lang.get('modal_buttons.close')}
                            onClick={() => this.handleClose()} />
                    </ControlsBar>
                </div>
            </DialogContainer>
        );
    }
}
