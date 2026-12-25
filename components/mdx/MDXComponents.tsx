import TOCInline from 'pliny/ui/TOCInline'
import dynamic from 'next/dynamic'
import BlogNewsletterForm from 'pliny/ui/BlogNewsletterForm'
import type { MDXComponents } from 'mdx/types'
import Image from './Image'
import TableWrapper from './TableWrapper'
import Pre from './Pre'
import CustomLink from '@/components/common/Link'
import CommuteLens from './commute/CommuteLens'
import CommuteExperiment, { CommuteStory } from './commute/CommuteExperiment'
import {
  ClassSizeExperiment,
  FriendshipExperiment,
  FeedbackExperiment,
  ScheduleExperiment,
} from './commute/PerspectiveLabs'
import { PhotoExperiment, PrinterExperiment } from './commute/DecisionLabs'
import {
  BridgeExperiment,
  DemandExperiment,
  GateExperiment,
  QueueExperiment,
} from './commute/CommuteLabs'

export const components: MDXComponents = {
  CapabilityHandbook: dynamic(() => import('./handbook/Handbook')),
  Image,
  TOCInline,
  a: CustomLink,
  pre: Pre,
  table: TableWrapper,
  BlogNewsletterForm,
  CommuteExperiment,
  CommuteStory,
  CommuteLens,
  ClassSizeExperiment,
  FriendshipExperiment,
  FeedbackExperiment,
  ScheduleExperiment,
  PhotoExperiment,
  PrinterExperiment,
  BridgeExperiment,
  DemandExperiment,
  GateExperiment,
  QueueExperiment,
}
