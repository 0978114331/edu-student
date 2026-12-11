import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Lock,
  ArrowRight,
  Star,
} from 'lucide-react';
import { SUBJECTS } from '@/data/lmsCatalog';
import { computeCourseProgress, filterCourses } from '@/lib/lmsEngine';
import { checkCourseAccess } from '@/lib/rbac';
import { useEducation } from '@/context/EducationContext';
import { useAuth } from '@/context/AuthContext';
import { useLang } from '@/context/LanguageContext';
import { translateCourseLevel } from '@/lib/i18nCatalog';

export default function CoursesPage() {
  const { lang, t } = useLang();
  const { profile } = useAuth();
  const { courses, userProgress, enrollCourse, toggleSaveCourse } = useEducation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tier, setTier] = useState<'all' | 'free' | 'premium'>('all');

  const isKm = lang === 'km';
  const q = searchParams.get('q') ?? '';
  const subject = searchParams.get('subject') ?? 'all';

  const filtered = useMemo(
    () => filterCourses(courses, { query: q, subject, tier }),
    [courses, q, subject, tier]
  );

  function setSubjectFilter(slug: string) {
    const next = new URLSearchParams(searchParams);
    if (slug && slug !== 'all') next.set('subject', slug);
    else next.delete('subject');
    setSearchParams(next);
  }

  return (
    <div className="pt-16 pb-20 md:pb-8 min-h-screen">
      <div className="section py-8 sm:py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-brand-600 dark:text-brand-400">
              {isKm ? 'ប្រព័ន្ធសិក្សា EDU' : 'EDU LMS'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
              {t('courses.title')}
            </h1>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1.5">
              {t('courses.subtitle')}
            </p>
          </div>
          <Link to="/dashboard" className="btn-outline !py-2 !px-4 text-xs sm:text-sm self-start md:self-auto">
            {t('nav.dashboard')}
          </Link>
        </div>

        {/* Search & Plan Filters */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => {
                const next = new URLSearchParams(searchParams);
                if (e.target.value) next.set('q', e.target.value);
                else next.delete('q');
                setSearchParams(next);
              }}
              placeholder={t('courses.searchPlaceholder')}
              className="input !pl-10"
            />
          </div>
          <select
            value={tier}
            onChange={(e) => setTier(e.target.value as 'all' | 'free' | 'premium')}
            className="input sm:!w-44"
            aria-label={isKm ? 'ត្រងកម្រិតវគ្គសិក្សា' : 'Filter course plan'}
          >
            <option value="all">{t('tools.allPlans')}</option>
            <option value="free">{t('common.free')}</option>
            <option value="premium">{t('common.pro')}</option>
          </select>
        </div>

        {/* Interactive Subject Filter Buttons */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubjectFilter('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              subject === 'all'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-brand-400'
            }`}
          >
            {t('courses.allSubjects')}
          </button>
          {SUBJECTS.map((s) => (
            <button
              key={s.slug}
              type="button"
              onClick={() => setSubjectFilter(s.slug)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                subject === s.slug
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-brand-400'
              }`}
            >
              {isKm ? s.nameKm : s.nameEn}
            </button>
          ))}
        </div>

        {/* Course Grid */}
        {filtered.length === 0 ? (
          <div className="card p-10 text-center mt-8 text-slate-500 dark:text-slate-400">
            <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">{t('tools.noResults')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-7">
            {filtered.map((course) => {
              const isEnrolled = userProgress.enrolledCourseIds.includes(course.id);
              const isSaved = userProgress.savedCourseIds.includes(course.id);
              const progress = computeCourseProgress(course.lessons, userProgress.completedLessonIds);
              const hasAccess = checkCourseAccess({
                isPremium: course.isPremium,
                userPlan: profile?.plan,
                isOwnerOrAdmin: profile?.role === 'admin' || profile?.id === course.teacherId,
              });

              return (
                <article key={course.id} className="card overflow-hidden flex flex-col">
                  <div className="relative h-44 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    {course.coverUrl ? (
                      <img
                        src={course.coverUrl}
                        alt={isKm ? course.titleKm : course.titleEn}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-brand-500/20 to-accent-500/20" />
                    )}
                    <button
                      type="button"
                      onClick={() => toggleSaveCourse(course.id)}
                      aria-label={
                        isSaved
                          ? isKm
                            ? 'ដកចេញពីវគ្គដែលបានរក្សាទុក'
                            : 'Unsave course'
                          : isKm
                            ? 'រក្សាទុកវគ្គសិក្សា'
                            : 'Save course'
                      }
                      className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 grid place-items-center shadow-sm hover:scale-105 transition"
                    >
                      <Bookmark
                        className={`w-4 h-4 ${
                          isSaved ? 'fill-brand-600 text-brand-600' : 'text-slate-500'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                      <span className="text-brand-600 dark:text-brand-400">
                        {translateCourseLevel(course.level, lang)} · {course.lessons.length} {t('courses.lessonsCount')}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {course.rating.toFixed(1)}
                      </span>
                    </div>

                    <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100 mt-1.5 line-clamp-1">
                      {isKm ? course.titleKm : course.titleEn}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2 flex-1">
                      {isKm ? course.descriptionKm : course.descriptionEn}
                    </p>

                    <div className="mt-4 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
                      <span>{course.teacherName}</span>
                      <span className="font-semibold">
                        {course.isPremium ? t('common.pro') : t('common.free')}
                      </span>
                    </div>

                    {isEnrolled && (
                      <div className="mt-3">
                        <div className="flex justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                          <span>{t('courses.enrolled')}</span>
                          <span>{progress.percentage}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-brand-600 rounded-full"
                            style={{ width: `${progress.percentage}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="mt-4 flex items-center gap-2">
                      <Link
                        to={`/courses/${course.id}`}
                        onClick={() => {
                          if (hasAccess && !isEnrolled) enrollCourse(course.id);
                        }}
                        className="btn-primary flex-1 !py-2.5 text-xs"
                      >
                        {!hasAccess ? (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            {t('courses.lockedPro')}
                          </>
                        ) : isEnrolled ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {t('courses.continue')}
                          </>
                        ) : (
                          <>
                            {t('courses.enrollNow')}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
