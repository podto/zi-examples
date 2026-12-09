// App.tsx — entrypoint passed to esbuild. The 5-file demo's entire job
// after the imports walk is "instantiate Root once, mount the widget tree".
import Root from "./Root.tsx";

zi.mount(zi.h(Root));
