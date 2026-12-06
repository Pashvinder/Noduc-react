/*
 * Dispatcher component mapping Wrapped slide type identifiers to slide components.
 * Course concept: Lookup table pattern, uniform prop passing without switch boilerplate.
 */
import IntroSlide from './slides/IntroSlide.jsx';
import NumbersSlide from './slides/NumbersSlide.jsx';
import SgpaSlide from './slides/SgpaSlide.jsx';
import TopSubjectSlide from './slides/TopSubjectSlide.jsx';
import RoomToGrowSlide from './slides/RoomToGrowSlide.jsx';
import AttendanceSlide from './slides/AttendanceSlide.jsx';
import MarksRaceSlide from './slides/MarksRaceSlide.jsx';
import SkillsBuildsSlide from './slides/SkillsBuildsSlide.jsx';
import ClassStandingSlide from './slides/ClassStandingSlide.jsx';
import PersonaSlide from './slides/PersonaSlide.jsx';
import OutroSlide from './slides/OutroSlide.jsx';
import JourneySemestersSlide from './slides/JourneySemestersSlide.jsx';
import SgpaTrendSlide from './slides/SgpaTrendSlide.jsx';
import SemExtremesSlide from './slides/SemExtremesSlide.jsx';
import JourneySubjectsSlide from './slides/JourneySubjectsSlide.jsx';

const SLIDE_MAP = {
  intro: IntroSlide,
  numbers: NumbersSlide,
  sgpa: SgpaSlide,
  'top-subject': TopSubjectSlide,
  'room-to-grow': RoomToGrowSlide,
  attendance: AttendanceSlide,
  'marks-race': MarksRaceSlide,
  'skills-builds': SkillsBuildsSlide,
  'class-standing': ClassStandingSlide,
  persona: PersonaSlide,
  outro: OutroSlide,
  'journey-semesters': JourneySemestersSlide,
  'sgpa-trend': SgpaTrendSlide,
  'sem-extremes': SemExtremesSlide,
  'journey-subjects': JourneySubjectsSlide,
};

function WrapSlideView({ slide, stageProps, outroActions = {} }) {
  const Component = SLIDE_MAP[slide.type];
  if (!Component) return null;

  if (slide.type === 'intro') {
    return (
      <Component
        data={slide.data}
        isActive={stageProps.isActive}
        isStarted={stageProps.isStarted}
        onStart={stageProps.onStart}
      />
    );
  }

  if (slide.type === 'outro') {
    return (
      <Component
        data={slide.data}
        isActive={stageProps.isActive}
        onReplay={stageProps.onReplay}
        onExit={stageProps.onExit}
        canShare={outroActions.canShare}
        isSaving={outroActions.isSaving}
        onSaveCard={outroActions.onSaveCard}
        onShareCard={outroActions.onShareCard}
      />
    );
  }

  return <Component data={slide.data} isActive={stageProps.isActive} isPaused={stageProps.isPaused} />;
}

export default WrapSlideView;
