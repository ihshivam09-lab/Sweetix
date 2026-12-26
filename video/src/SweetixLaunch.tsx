import React, {useEffect} from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useVideoConfig,
} from 'remotion';
import {AmbientBackdrop} from './components/AmbientBackdrop';
import {CaptionBar} from './components/CaptionBar';
import {TopProgressBar} from './components/TopProgressBar';
import {ensureLocalFonts} from './fonts';
import {Scene1Hook} from './scenes/Scene1Hook';
import {Scene2Brand} from './scenes/Scene2Brand';
import {Scene3Desktop} from './scenes/Scene3Desktop';
import {Scene4Mobile} from './scenes/Scene4Mobile';
import {Scene5Outro} from './scenes/Scene5Outro';
import {SCENES} from './theme';

export const SweetixLaunch: React.FC = () => {
  const {durationInFrames, fps} = useVideoConfig();

  useEffect(() => {
    ensureLocalFonts();
  }, []);

  return (
    <AbsoluteFill>
      {/* Shared soundtrack bed with graceful fade-in/fade-out */}
      <Audio
        src={staticFile('assets/audio/sweetix-launch-bed.wav')}
        volume={(f) =>
          interpolate(
            f,
            [0, fps * 0.8, durationInFrames - fps * 1.4, durationInFrames],
            [0, 0.82, 0.82, 0],
            {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
          )
        }
      />

      {/* Persistent ambient backdrop (transitions smoothly to espresso dark in Scene 5) */}
      <AmbientBackdrop />

      {/* Scene 1: 00:00–00:07 Hook / Kinetic Type */}
      <Sequence from={SCENES.hook.from} durationInFrames={SCENES.hook.duration} name="Hook">
        <Scene1Hook />
      </Sequence>

      {/* Scene 2: 00:07–00:14 Brand Reveal + Badges */}
      <Sequence from={SCENES.brand.from} durationInFrames={SCENES.brand.duration} name="BrandReveal">
        <Scene2Brand />
      </Sequence>

      {/* Scene 3: 00:14–00:25 Desktop User Showcase */}
      <Sequence from={SCENES.desktop.from} durationInFrames={SCENES.desktop.duration} name="DesktopShowcase">
        <Scene3Desktop />
      </Sequence>

      {/* Scene 4: 00:25–00:38 Mobile User Walkthrough */}
      <Sequence from={SCENES.mobile.from} durationInFrames={SCENES.mobile.duration} name="MobileWalkthrough">
        <Scene4Mobile />
      </Sequence>

      {/* Scene 5: 00:38–00:45.5 Launch Outro */}
      <Sequence from={SCENES.outro.from} durationInFrames={SCENES.outro.duration} name="LaunchOutro">
        <Scene5Outro />
      </Sequence>

      {/* Subtle persistent top progress rail + watermark */}
      <TopProgressBar />

      {/* Animated word-synced Remotion Captions */}
      <CaptionBar />
    </AbsoluteFill>
  );
};
