import { ApiChapter } from './ApiChapter';
import { ChapterRail } from './ChapterRail';
import { DatabaseChapter } from './DatabaseChapter';
import { FrameworkChapter } from './FrameworkChapter';
import { OrmChapter } from './OrmChapter';
import { StackIntro } from './StackIntro';

/** "Under the hood": the immersive scroll story about the backend. */
export function Stack() {
  return (
    <>
      <StackIntro />
      <FrameworkChapter />
      <OrmChapter />
      <ApiChapter />
      <DatabaseChapter />
      <ChapterRail />
    </>
  );
}
