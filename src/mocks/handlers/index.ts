import { feedbackHandlers } from './feedback'
import { healthHandlers } from './health'
import { reviewDocumentHandlers } from './reviewDocument'

/** Every mock handler. Add a resource's handlers here when its schema exists. */
export const handlers = [...healthHandlers, ...reviewDocumentHandlers, ...feedbackHandlers]
