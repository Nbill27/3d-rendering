import {Composition} from "remotion";
import {TirtaPodcast} from "./videos/tirta/TirtaPodcast";
import {DURATION_FRAMES, FPS} from "./videos/tirta/captions";

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="TirtaPodcast"
				component={TirtaPodcast}
				durationInFrames={DURATION_FRAMES}
				fps={FPS}
				width={1080}
				height={1920}
			/>
		</>
	);
};
