import '@testing-library/jest-dom/vitest'

// jsdom has <dialog> but not its methods.
HTMLDialogElement.prototype.showModal = function showModal() {
  this.setAttribute('open', '')
}
HTMLDialogElement.prototype.close = function close() {
  this.removeAttribute('open')
}
