import { describe, expect, it } from '@jest/globals'
import { generateWAMessageContent } from '../../Utils/messages'

const baseMessage = {
	xhtml: {
		html: '<html><body><h1>Phoenix</h1></body></html>'
	},
	interactiveButtons: [
		{
			name: 'quick_reply',
			buttonParamsJson: {
				display_text: 'SPIN',
				id: '/slotx spin'
			}
		}
	]
}

describe('PHX-004 - XHTML + Native Flow hybrid messages', () => {
	it('uses sibling placement by default', async () => {
		const message = await generateWAMessageContent(baseMessage as any, {} as any)

		expect(message.botForwardedMessage?.message?.richResponseMessage).toBeDefined()

		const interactive = message.viewOnceMessage?.message?.interactiveMessage
		expect(message.viewOnceMessage?.message?.botForwardedMessage).toBeFalsy()
		expect(interactive).toBeDefined()
		expect(interactive?.nativeFlowMessage?.buttons).toHaveLength(1)
		expect(interactive?.nativeFlowMessage?.buttons?.[0]?.name).toBe('quick_reply')
		expect(JSON.parse(interactive?.nativeFlowMessage?.buttons?.[0]?.buttonParamsJson || '{}')).toEqual({
			display_text: 'SPIN',
			id: '/slotx spin'
		})
	})

	it('supports view_once placement for on-device compatibility testing', async () => {
		const message = await generateWAMessageContent(
			{
				...baseMessage,
				xhtml: {
					...baseMessage.xhtml,
					hybridPlacement: 'view_once'
				}
			} as any,
			{} as any
		)

		expect(message.botForwardedMessage).toBeNull()
		expect(message.viewOnceMessage?.message?.botForwardedMessage?.message?.richResponseMessage).toBeDefined()
		expect(message.viewOnceMessage?.message?.interactiveMessage).toBeDefined()
	})

	it('supports bot_forwarded placement for on-device compatibility testing', async () => {
		const message = await generateWAMessageContent(
			{
				...baseMessage,
				xhtml: {
					...baseMessage.xhtml,
					hybridPlacement: 'bot_forwarded'
				}
			} as any,
			{} as any
		)

		expect(message.viewOnceMessage).toBeNull()
		expect(message.botForwardedMessage?.message?.richResponseMessage).toBeDefined()
		expect(message.botForwardedMessage?.message?.interactiveMessage).toBeDefined()
	})
})
