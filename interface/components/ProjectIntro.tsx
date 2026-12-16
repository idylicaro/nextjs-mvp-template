type ProjectIntroProps = { name: string };

/**
 * Sample home screen. Delete it once the MVP has its own.
 *
 * Example: <ProjectIntro name="mvp-template" />
 */
export function ProjectIntro({ name }: ProjectIntroProps) {
  return (
    <main>
      <h1>{name}</h1>
      <p>
        Up and running. See <a href="/api/v1/status">/api/v1/status</a>.
      </p>
    </main>
  );
}
