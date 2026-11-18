import { _decorator, Component, Label, Node, UITransform, Color } from 'cc';

const { ccclass } = _decorator;

// The only component placed in the scene. Everything else is built from code,
// so the scene file stays trivial and all UI changes happen in scripts.
@ccclass('Boot')
export class Boot extends Component {
    start() {
        const title = new Node('Title');
        title.parent = this.node;
        title.addComponent(UITransform);
        const label = title.addComponent(Label);
        label.string = '卖烧饼成为世界首富';
        label.fontSize = 48;
        label.color = new Color(255, 200, 80);
        console.log('BOOT_OK');
    }
}
