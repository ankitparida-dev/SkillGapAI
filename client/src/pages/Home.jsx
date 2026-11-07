import UploadCard from '../components/upload/UploadCard';
import RecentAnalysis from '../components/dashboard/RecentAnalysis';
import PopularRoles from '../components/dashboard/PopularRoles';
import ProgressCard from '../components/dashboard/ProgressCard';
import SkillGapInfoCard from '../components/dashboard/SkillGapInfoCard';
import Skeleton from '../components/ui/Skeleton';
import useDelayedReady from '../hooks/useDelayedReady';
import useAuth from '../hooks/useAuth'; // NEW: Import Auth hook

export default function Home() {
  const ready = useDelayedReady(300);
  const { user } = useAuth(); // Get the logged-in user

  // Get just the first name (e.g., "Ankit" instead of "Ankit Parida")
  const firstName = user?.name ? user.name.split(' ')[0] : 'User';

  return (
    <>
      {/* Header */}
      <div className="mb-6 lg:mb-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-slate-400 dark:text-slate-500 uppercase mb-3">
          Welcome back, {firstName} {/* DYNAMIC NAME HERE */}
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mb-1">
          Your Career, Smarter.
        </h1>
        <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-lime-400 mb-4">
          Powered by AI.
        </h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-base sm:text-lg">
          Upload your resume, choose a target role, and get a complete analysis
          — including your skills, gaps, learning roadmap, and more.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 lg:gap-6 items-start">
        <div className="lg:col-span-3 flex min-w-0 flex-col gap-5 lg:gap-6">
          <UploadCard />

          {ready ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 lg:gap-6 items-start">
              <RecentAnalysis />
              <PopularRoles />
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 lg:gap-6">
              {[...Array(2)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 min-h-[200px]"
                >
                  <Skeleton className="h-5 w-36 mb-6" />
                  {[...Array(3)].map((__, j) => (
                    <div key={j} className="flex items-center gap-3 mb-4">
                      <Skeleton circle className="w-10 h-10 shrink-0" />
                      <div className="flex-1">
                        <Skeleton className="h-4 w-36 mb-2" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-1 flex flex-col gap-5 lg:gap-6">
          <SkillGapInfoCard />
          <ProgressCard />
        </div>
      </div>
    </>
  );
}