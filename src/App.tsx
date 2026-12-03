/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { CareerOSProvider, useCareerOS } from "./context/CareerOSContext";
import { LandingPage } from "./components/LandingPage";
import { WorkspaceShell } from "./components/WorkspaceShell";
import { SmartDashboard } from "./modules/SmartDashboard";
import { DiscoverModule } from "./modules/DiscoverModule";
import { RoadmapModule } from "./modules/RoadmapModule";
import { LearnModule } from "./modules/LearnModule";
import { ProjectsModule } from "./modules/ProjectsModule";
import { OpportunitiesModule } from "./modules/OpportunitiesModule";
import { ResumeModule } from "./modules/ResumeModule";
import { InternshipsModule } from "./modules/InternshipsModule";
import { AgentModule } from "./modules/AgentModule";

const CareerOSRouter: React.FC = () => {
  const { showLanding, activeModule } = useCareerOS();

  if (showLanding) {
    return <LandingPage />;
  }

  return (
    <WorkspaceShell>
      {activeModule === "dashboard" && <SmartDashboard />}
      {activeModule === "discover" && <DiscoverModule />}
      {activeModule === "roadmap" && <RoadmapModule />}
      {activeModule === "learn" && <LearnModule />}
      {activeModule === "projects" && <ProjectsModule />}
      {activeModule === "opportunities" && <OpportunitiesModule />}
      {activeModule === "resume" && <ResumeModule />}
      {activeModule === "internships" && <InternshipsModule />}
      {activeModule === "agent" && <AgentModule />}
    </WorkspaceShell>
  );
};

export default function App() {
  return (
    <CareerOSProvider>
      <CareerOSRouter />
    </CareerOSProvider>
  );
}
