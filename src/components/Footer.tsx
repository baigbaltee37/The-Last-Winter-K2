import type { PageView } from '../types.ts';
import { CampusPulseLogo } from './BrandMark.tsx';

interface FooterProps {
  onNavigate: (page: PageView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#101B35] text-slate-300 border-t border-white/10 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-3">
            <CampusPulseLogo inverted />
            <p className="text-sm text-slate-300 max-w-md leading-relaxed">
              Your Campus. Your Voice. Your Impact. Built as a transparent student
              experience and campus facility reporting platform for NUTECH University.
            </p>
            <p className="text-xs text-slate-400">
              National University of Technology (NUTECH) · Sector I-12, Islamabad
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-3">
              Platform Navigation
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#36C9D8] transition-colors cursor-pointer"
                >
                  Campus Overview
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('explorer')}
                  className="hover:text-[#36C9D8] transition-colors cursor-pointer"
                >
                  Explore Campus Reports
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('report')}
                  className="hover:text-[#36C9D8] transition-colors cursor-pointer"
                >
                  Report an Issue
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="hover:text-[#36C9D8] transition-colors cursor-pointer"
                >
                  Student Dashboard
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-3">
              Operations &amp; Governance
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-[#36C9D8] transition-colors cursor-pointer"
                >
                  Administrator Console
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('auth')}
                  className="hover:text-[#36C9D8] transition-colors cursor-pointer"
                >
                  Student Sign In / Register
                </button>
              </li>
              <li className="text-slate-400 text-xs pt-1">
                Anonymous submissions mask student names from peer feeds while
                maintaining verified audit accountability for Campus Operations.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} CAMPUS PULSE — NUTECH Student Experience Platform</span>
          <span>9 Active Campus Departments · Live Issue Tracking</span>
        </div>
      </div>
    </footer>
  );
}
