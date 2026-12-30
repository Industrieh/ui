/*
 * Before React is loaded. In a browser, and while an app is being written, React measures what each
 * component takes, and reads its props to say what changed. It only does it when it finds these two.
 * What throws when it is read breaks the app there, and nowhere else.
 */
console.timeStamp ??= () => {}
performance.measure ??= (() => {}) as unknown as Performance['measure']
