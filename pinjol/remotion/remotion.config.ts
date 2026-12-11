import { Config } from "@remotion/cli/config";
import path from "path";
// Library aset v2 tinggal di ../assets/v2 (di luar root remotion), jadi
// alias three/react diarahkan ke node_modules proyek ini.
Config.overrideWebpackConfig((config) => ({
  ...config,
  resolve: {
    ...config.resolve,
    alias: {
      ...(config.resolve?.alias ?? {}),
      three: path.resolve(process.cwd(), "node_modules/three"),
      react: path.resolve(process.cwd(), "node_modules/react"),
      "react-dom": path.resolve(process.cwd(), "node_modules/react-dom"),
    },
  },
}));
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
