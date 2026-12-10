// jsdom has no modal dialogs: opening one only has to make its content reachable.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
	this.open = true;
};
