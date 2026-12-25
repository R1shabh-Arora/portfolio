import React from 'react';

export default function Footer() {
  return (
    <footer className="py-8 mt-8 border-t">
      <div className="max-w-6xl mx-auto px-6 text-center text-sm text-gray-600">
        <div>Copyright © {new Date().getFullYear()} Rishabh Arora</div>
        <div className="mt-2">Made with ❤️</div>
      </div>
    </footer>
  );
}
