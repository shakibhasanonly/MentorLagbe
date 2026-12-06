import Link from 'next/link';
import Image from 'next/image';
import { Mail, MapPin, Phone } from 'lucide-react';
import { FaFacebookF, FaInstagram, FaLinkedinIn } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';

export default function Footer() {
  return (
    <footer className="bg-[#0F172A] text-gray-300">
      <div className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" className="mb-5 inline-flex items-center gap-2">
              <Image
                src="/mentorlagbe-logo.png"
                alt="MentorLagbe Logo"
                width={42}
                height={42}
                className="rounded-lg"
              />
              <span className="text-2xl font-bold text-white">
                Mentor<span className="text-amber-400">Lagbe</span>
              </span>
            </Link>

            <p className="max-w-xs text-sm leading-7 text-gray-400">
              Connecting students with qualified tutors to make learning easier,
              smarter, and more accessible.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-lg font-semibold text-white">
              Quick Links
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/" className="transition hover:text-amber-400">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/tuitions"
                  className="transition hover:text-amber-400"
                >
                  Browse Tuitions
                </Link>
              </li>
              <li>
                <Link
                  href="/pricing"
                  className="transition hover:text-amber-400"
                >
                  Pricing / Pro Plans
                </Link>
              </li>
              <li>
                <Link
                  href="/#how-it-works"
                  className="transition hover:text-amber-400"
                >
                  How It Works
                </Link>
              </li>
              <li>
                <Link
                  href="/sign-in"
                  className="transition hover:text-amber-400"
                >
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-5 text-lg font-semibold text-white">
              Contact Us
            </h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-center gap-3">
                <Mail size={18} className="shrink-0 text-amber-400" />
                <a
                  href="mailto:support@mentorlagbe.com"
                  className="transition hover:text-amber-400"
                >
                  support@mentorlagbe.com
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="shrink-0 text-amber-400" />
                <a
                  href="tel:0123456789"
                  className="transition hover:text-amber-400"
                >
                  0123456789
                </a>
              </li>
              <li className="flex items-center gap-3">
                <MapPin size={18} className="shrink-0 text-amber-400" />
                <span>Bangladesh</span>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="mb-5 text-lg font-semibold text-white">Follow Us</h3>
            <p className="mb-5 text-sm leading-6 text-gray-400">
              Stay connected with MentorLagbe and follow our latest updates.
            </p>

            <div className="flex items-center gap-3">
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-blue-600 hover:text-white"
              >
                <FaFacebookF size={18} />
              </a>

              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-pink-600 hover:text-white"
              >
                <FaInstagram size={19} />
              </a>

              <a
                href="https://x.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-black hover:text-white"
              >
                <FaXTwitter size={18} />
              </a>

              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-blue-700 hover:text-white"
              >
                <FaLinkedinIn size={19} />
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-12 border-t border-white/10 pt-6 text-center">
          <p className="text-sm text-gray-400">
            © 2026 MentorLagbe. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
