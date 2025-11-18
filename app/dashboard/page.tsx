/**
 * Dashboard Page
 *
 * Main dashboard for authenticated users
 */

'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    router.push('/auth/signin');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {session?.user?.name || 'Student'}!
          </h1>
          <p className="mt-2 text-gray-600">Here&apos;s your StudyHub dashboard</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Courses Card */}
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold text-gray-900">Courses</h2>
            <p className="mt-2 text-sm text-gray-600">
              View and manage your Canvas courses
            </p>
            <Link
              href="/courses"
              className="mt-4 inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-500"
            >
              View courses →
            </Link>
          </div>

          {/* Settings Card */}
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold text-gray-900">Settings</h2>
            <p className="mt-2 text-sm text-gray-600">
              Manage your profile and API keys
            </p>
            <Link
              href="/settings"
              className="mt-4 inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-500"
            >
              Go to settings →
            </Link>
          </div>

          {/* Sync Card */}
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold text-gray-900">Canvas Sync</h2>
            <p className="mt-2 text-sm text-gray-600">
              Sync your Canvas courses and materials
            </p>
            <button
              onClick={async () => {
                try {
                  const response = await fetch('/api/canvas/sync', {
                    method: 'POST',
                  });
                  if (response.ok) {
                    alert('Sync started! Check back in a few moments.');
                  } else {
                    const data = await response.json();
                    alert(data.error || 'Failed to sync');
                  }
                } catch (error) {
                  alert('Failed to sync courses');
                }
              }}
              className="mt-4 inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-500"
            >
              Sync now →
            </button>
          </div>
        </div>

        {session?.user?.isCityUEmail && (
          <div className="mt-6 rounded-lg bg-blue-50 p-4">
            <p className="text-sm text-blue-800">
              ✓ Your CityU email is verified. You have access to all features!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
