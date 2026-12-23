import { Composition, Folder } from "remotion";
import { CollectionVideo } from "./HubBoxCollection/CollectionVideo";
import { ObsessivelyDesigned } from "./ObsessivelyDesigned/ObsessivelyDesigned";
import { PickupPointMap } from "./PickupPointMap/PickupPointMap";
import { HubBoxHours } from "./HubBoxHours/HubBoxHours";
import { SmartFiltering } from "./SmartFiltering/SmartFiltering";
import { JunoRoles } from "./JunoRoles/JunoRoles";
import { JunoLean } from "./JunoLean/JunoLean";
import { JunoTense } from "./JunoTense/JunoTense";
import { HubBoxPhone } from "./HubBoxPhone/HubBoxPhone";
import { HubBoxConfirm } from "./HubBoxConfirm/HubBoxConfirm";
import { HubBoxConfirm05 } from "./HubBoxConfirm/HubBoxConfirm05";
import * as HB from "./HubBoxCollection/theme";
import { AnswersScene } from "./FieldMarketing/AnswersScene";
import { AskScene } from "./FieldMarketing/AskScene";
import { BoothScene } from "./FieldMarketing/BoothScene";
import { EventsScene } from "./FieldMarketing/EventsScene";
import {
  FieldMarketingVideo,
  SCENES,
  TOTAL_DURATION,
} from "./FieldMarketing/FieldMarketingVideo";
import { RoleScene } from "./FieldMarketing/RoleScene";
import { ShrugScene } from "./FieldMarketing/ShrugScene";
import { FPS, HEIGHT, WIDTH } from "./FieldMarketing/theme";

const scenes = [
  { id: "Ask", component: AskScene, durationInFrames: SCENES.ask },
  { id: "Role", component: RoleScene, durationInFrames: SCENES.role },
  { id: "Answers", component: AnswersScene, durationInFrames: SCENES.answers },
  { id: "Events", component: EventsScene, durationInFrames: SCENES.events },
  { id: "Booth", component: BoothScene, durationInFrames: SCENES.booth },
  { id: "Shrug", component: ShrugScene, durationInFrames: SCENES.shrug },
];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HubBoxConfirm05"
        component={HubBoxConfirm05}
        durationInFrames={330}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="HubBoxConfirm"
        component={HubBoxConfirm}
        durationInFrames={528}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="HubBoxPhone"
        component={HubBoxPhone}
        durationInFrames={235}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="JunoTense"
        component={JunoTense}
        durationInFrames={518}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="JunoLean"
        component={JunoLean}
        durationInFrames={518}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="JunoRoles"
        component={JunoRoles}
        durationInFrames={325}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="HubBoxHours"
        component={HubBoxHours}
        durationInFrames={530}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="SmartFiltering"
        component={SmartFiltering}
        durationInFrames={612}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="PickupPointMap"
        component={PickupPointMap}
        durationInFrames={612}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="ObsessivelyDesigned"
        component={ObsessivelyDesigned}
        durationInFrames={420}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="HubBoxCollection"
        component={CollectionVideo}
        durationInFrames={HB.DURATION}
        fps={HB.FPS}
        width={HB.WIDTH}
        height={HB.HEIGHT}
      />
      <Composition
        id="FieldMarketing"
        component={FieldMarketingVideo}
        durationInFrames={TOTAL_DURATION}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Folder name="FieldMarketing-Scenes">
        {scenes.map((s) => (
          <Composition
            key={s.id}
            id={s.id}
            component={s.component}
            durationInFrames={s.durationInFrames}
            fps={FPS}
            width={WIDTH}
            height={HEIGHT}
          />
        ))}
      </Folder>
    </>
  );
};
