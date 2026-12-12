/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { DuelGame } from './components/DuelGame';

export default function App() {
  return (
    <div className="w-full h-full min-h-screen bg-[#070505] text-[#ece1cf] font-['Noto_Serif_TC',serif]">
      <DuelGame />
    </div>
  );
}
