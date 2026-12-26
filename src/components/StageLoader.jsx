import { lazy, Suspense, useSyncExternalStore } from "react";

// The 3D scene (three.js + react-three-fiber, ~1 MB) is a separate chunk that
// loads after the page's text and links work. It is never prerendered.
const Stage = lazy(() => import("../stage/Stage"));

const subscribe = () => () => {};
const StageLoader = () => {
  // False in the prerendered HTML and while hydrating, then true.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  return (
    <div className='stage' aria-hidden='true'>
      {mounted && (
        <Suspense fallback={null}>
          <Stage />
        </Suspense>
      )}
    </div>
  );
};

export default StageLoader;
