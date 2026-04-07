import { httpClient } from '@/shared/http/client'
import { env } from '@/shared/config/env'

export type SubscriberEmailCampaignPayload = {
  subject: string
  html_content: string
}

export async function sendSubscriberEmailCampaignRequest(
  payload: SubscriberEmailCampaignPayload,
) {
  await httpClient.post(env.subscriberEmailCampaignEndpoint, payload)
}
