/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Splash } from './pages/Splash';
import { Intel } from './pages/Intel';
import { Dashboard } from './pages/Dashboard';
import { Analytics } from './pages/Analytics';
import { Command } from './pages/Command';
import { Logs } from './pages/Logs';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route
          path="/command"
          element={
            <Layout>
              <Command />
            </Layout>
          }
        />
        <Route
          path="/intel"
          element={
            <Layout>
              <Intel />
            </Layout>
          }
        />
        <Route
          path="/dashboard"
          element={
            <Layout>
              <Dashboard />
            </Layout>
          }
        />
        <Route
          path="/analytics"
          element={
            <Layout>
              <Analytics />
            </Layout>
          }
        />
        <Route
          path="/logs"
          element={
            <Layout>
              <Logs />
            </Layout>
          }
        />
        <Route path="*" element={<Navigate to="/command" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

