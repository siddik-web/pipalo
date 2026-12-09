import { ComponentType } from 'react';
import { Props } from './Frame';
import { GlyphBoard, KanaSounds } from './GlyphBoard';
import { NumberBoard } from './NumberBoard';
import { Tracing } from './Tracing';
import { ColorTap, BubblePop, Memory, AnimalSounds, Shapes, BasicMath, FirstWords, Jigsaw } from './Games';
import { Coloring, Storybooks, Rhymes, Piano } from './Art';

export const RENDERERS: Record<string, ComponentType<Props>> = {
  alphabet: GlyphBoard, 'letter-sounds': GlyphBoard, 'bn-vowels': GlyphBoard, 'bn-consonants': GlyphBoard, 'bn-signs': GlyphBoard,
  'ko-vowels': GlyphBoard, 'ko-consonants': GlyphBoard, 'ko-syllables': GlyphBoard,
  hiragana: GlyphBoard, katakana: GlyphBoard, kanji: GlyphBoard, 'kana-sounds': KanaSounds,
  numbers: NumberBoard, 'bn-numbers': NumberBoard, 'ja-numbers': NumberBoard, 'ko-numbers': NumberBoard,
  tracing: Tracing, 'bn-tracing': Tracing, 'writing-board': Tracing,
  'color-tap': ColorTap, 'bubble-pop': BubblePop, memory: Memory, 'animal-sounds': AnimalSounds, shapes: Shapes,
  'basic-math': BasicMath, 'first-words': FirstWords, jigsaw: Jigsaw,
  coloring: Coloring, storybooks: Storybooks, rhymes: Rhymes, piano: Piano
};
