import { Config } from '@remotion/cli/config';

// Keep Remotion output consistent with the HTML and Manim engines so the
// compositor can join them without re-timing: 1920x1080, 30fps, H.264/yuv420p.
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setCrf(18);
