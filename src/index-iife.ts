import * as tosijsProduct from "./index";
import * as tosijs from "tosijs";
import * as tosijsUi from "tosijs-ui";
/*
tosijs-ui moved the theme editor out of its root barrel into `tosijs-ui/theme-editor`, which
took `<tosi-theme-editor>` and `tosijsUi.tosiThemeEditor` out of this CDN bundle. The owner's
call on #2515 was not to narrow `globalThis.tosijsUi` for CDN pages, and upstream's own CDN
bundle keeps it, so it is merged back here.
*/
import * as themeEditor from "tosijs-ui/theme-editor";

Object.assign(globalThis, {
  tosijs,
  tosijsUi: { ...tosijsUi, ...themeEditor },
  tosijsProduct,
});
