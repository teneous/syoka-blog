import type { MDXComponents } from 'mdx/types'
import Image from './Image'
import TableWrapper from './TableWrapper'
import Pre from './Pre'
import CustomLink from '@/components/common/Link'
import CommuteLens from './commute/CommuteLens'
import {
  CapabilityHandbook,
  CommuteExperiment,
  CommuteStory,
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
} from './Interactive'

function MarkdownImage({
  src,
  alt = '',
  width,
  height,
  ...rest
}: React.ImgHTMLAttributes<HTMLImageElement>) {
  if (typeof src === 'string' && width && height && src.startsWith('/')) {
    return (
      <Image
        src={src}
        alt={alt}
        width={Number(width)}
        height={Number(height)}
        sizes="(max-width: 860px) 100vw, 820px"
        {...rest}
      />
    )
  }
  // External Markdown images have no local dimensions.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} width={width} height={height} loading="lazy" {...rest} />
}

export const components: MDXComponents = {
  CapabilityHandbook,
  Image,
  img: MarkdownImage,
  a: CustomLink,
  pre: Pre,
  table: TableWrapper,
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
