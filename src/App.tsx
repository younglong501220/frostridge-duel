/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SekiroGame } from './components/SekiroGame';

export default function App() {
  return (
    <div className="w-full h-full min-h-screen bg-[#070505] text-[#ece1cf] font-['Noto_Serif_TC',serif]">
      <SekiroGame />
    </div>
  );
}
