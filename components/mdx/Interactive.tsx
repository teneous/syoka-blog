'use client'

import dynamic from 'next/dynamic'

// Keep the interactive articles out of the initial bundle for ordinary posts.
export const CapabilityHandbook = dynamic(() => import('./handbook/Handbook'))
export const CommuteExperiment = dynamic(() => import('./commute/CommuteExperiment'))
export const CommuteStory = dynamic(() =>
  import('./commute/CommuteExperiment').then((mod) => mod.CommuteStory)
)
export const ClassSizeExperiment = dynamic(() =>
  import('./commute/PerspectiveLabs').then((mod) => mod.ClassSizeExperiment)
)
export const FriendshipExperiment = dynamic(() =>
  import('./commute/PerspectiveLabs').then((mod) => mod.FriendshipExperiment)
)
export const FeedbackExperiment = dynamic(() =>
  import('./commute/PerspectiveLabs').then((mod) => mod.FeedbackExperiment)
)
export const ScheduleExperiment = dynamic(() =>
  import('./commute/PerspectiveLabs').then((mod) => mod.ScheduleExperiment)
)
export const PhotoExperiment = dynamic(() =>
  import('./commute/DecisionLabs').then((mod) => mod.PhotoExperiment)
)
export const PrinterExperiment = dynamic(() =>
  import('./commute/DecisionLabs').then((mod) => mod.PrinterExperiment)
)
export const BridgeExperiment = dynamic(() =>
  import('./commute/CommuteLabs').then((mod) => mod.BridgeExperiment)
)
export const DemandExperiment = dynamic(() =>
  import('./commute/CommuteLabs').then((mod) => mod.DemandExperiment)
)
export const GateExperiment = dynamic(() =>
  import('./commute/CommuteLabs').then((mod) => mod.GateExperiment)
)
export const QueueExperiment = dynamic(() =>
  import('./commute/CommuteLabs').then((mod) => mod.QueueExperiment)
)
