/* Entry point: loaded last so every module has registered before the first render */
const ready=boot().catch(e=>console.error('boot',e));
