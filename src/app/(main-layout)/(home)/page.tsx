import ReelStories from "../_components/Stories/ReelStories";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-[640px]">
      <div className="lg:overflow-hidden lg:rounded-2xl lg:border lg:border-default-200 lg:bg-content1 lg:shadow-sm">
        <ReelStories />
      </div>
    </div>
  );
}
