/*
 * UI tests for WrapStage: Start gate, tap zones, hold pause, animationend timer, Esc exit, and Audio mock.
 * Course concept: React Testing Library, mocked Audio & animationend, fake timers for hold gesture.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import WrapStage from '../components/wrap/WrapStage.jsx';
import WrapSlideView from '../components/wrap/WrapSlideView.jsx';
import useWrapAudio from '../hooks/useWrapAudio.js';

const MOCK_SLIDES = [
  { id: 'intro', type: 'intro', title: 'Intro', durationMs: 6000, palette: 1, data: { label: 'Nodus Wrapped', heading: 'Sem 2', firstName: 'Aarav', fullName: 'Aarav Sharma', photo: '', isPreview: false } },
  { id: 'numbers', type: 'numbers', title: 'By the numbers', durationMs: 6000, palette: 2, data: { subjectCount: 4, credits: 20, line: '4 subjects. 20 credits.' } },
  { id: 'persona', type: 'persona', title: 'Your persona', durationMs: 6000, palette: 3, data: { title: 'The Topper', reason: 'Finished with a 9.20 SGPA.' } },
  { id: 'outro', type: 'outro', title: 'Summary', durationMs: 0, palette: 4, data: { name: 'Aarav Sharma', semLabel: 'Sem 2', sgpa: 9.2, bestSubject: 'Algorithms (92/100)', personaTitle: 'The Topper', nodusScore: 9.1, musicTitle: 'Dance Playful Night', musicArtist: 'AleXZavesa', musicLicense: 'Pixabay Content License' } },
];

function StageHarness({ onExit }) {
  const audio = useWrapAudio();
  return <WrapStage slides={MOCK_SLIDES} audio={audio} onExit={onExit} renderSlide={(slide, props) => <WrapSlideView slide={slide} stageProps={props} />} />;
}

function mockFrameRect(frame) {
  frame.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 700, right: 400, bottom: 700 });
}

describe('WrapStage', () => {
  let audioInstances = [];

  beforeEach(() => {
    window.localStorage.clear();
    audioInstances = [];
    window.Audio = class MockAudio {
      constructor(src) {
        this.src = src;
        this.loop = false;
        this.volume = 1;
        this.play = vi.fn(() => Promise.resolve());
        this.pause = vi.fn();
        this.addEventListener = vi.fn();
        this.removeEventListener = vi.fn();
        audioInstances.push(this);
      }
    };
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    cleanup();
  });

  it('enforces Start gate before playing Audio and advancing on right/left taps', async () => {
    render(<StageHarness onExit={vi.fn()} />);
    const frame = screen.getByRole('region', { name: 'Nodus Wrapped' });
    mockFrameRect(frame);

    fireEvent.pointerDown(frame, { clientX: 320, pointerType: 'mouse', button: 0 });
    fireEvent.pointerUp(frame, { clientX: 320 });
    expect(screen.getByText('Sem 2')).toBeInTheDocument();
    expect(audioInstances[0].play).not.toHaveBeenCalled();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    });
    expect(audioInstances[0].play).toHaveBeenCalledTimes(1);
    expect(screen.getByText('4 subjects. 20 credits.')).toBeInTheDocument();

    fireEvent.pointerDown(frame, { clientX: 320, pointerType: 'mouse', button: 0 });
    fireEvent.pointerUp(frame, { clientX: 320 });
    expect(screen.getByText('The Topper')).toBeInTheDocument();

    fireEvent.pointerDown(frame, { clientX: 40, pointerType: 'mouse', button: 0 });
    fireEvent.pointerUp(frame, { clientX: 40 });
    expect(screen.getByText('4 subjects. 20 credits.')).toBeInTheDocument();
  });

  it('pauses on >200ms hold, resumes on release without tapping, and exits on Esc', async () => {
    vi.useFakeTimers();
    const onExit = vi.fn();
    render(<StageHarness onExit={onExit} />);
    const frame = screen.getByRole('region', { name: 'Nodus Wrapped' });
    mockFrameRect(frame);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    });
    fireEvent.pointerDown(frame, { clientX: 320, pointerType: 'mouse', button: 0 });
    act(() => { vi.advanceTimersByTime(250); });
    expect(frame).toHaveClass('wrap-paused');

    fireEvent.pointerUp(frame, { clientX: 320 });
    expect(frame).not.toHaveClass('wrap-paused');
    expect(screen.getByText('4 subjects. 20 credits.')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it('auto-advances via animationend and stops on last slide without auto-closing', async () => {
    const onExit = vi.fn();
    const { container } = render(<StageHarness onExit={onExit} />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    });
    expect(screen.getByText('4 subjects. 20 credits.')).toBeInTheDocument();

    fireEvent.animationEnd(container.querySelector('.wrap-progress-fill-active'));
    expect(screen.getByText('The Topper')).toBeInTheDocument();

    fireEvent.animationEnd(container.querySelector('.wrap-progress-fill-active'));
    expect(screen.getByText(/Dance Playful Night/)).toBeInTheDocument();
    expect(screen.getByText(/Pixabay Content License/)).toBeInTheDocument();
    expect(container.querySelector('.wrap-progress-fill-active')).toBeNull();
    expect(onExit).not.toHaveBeenCalled();
  });
});
