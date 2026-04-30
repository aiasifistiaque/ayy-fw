'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useDraftEmailMutation, useUpdateLeadMutation, useSendEmailMutation, type Lead } from '@/store/api/leadsApi';
import { toast } from 'sonner';
import { Send } from 'lucide-react';

interface Props {
	lead: Lead;
}

export default function EmailDraftPanel({ lead }: Props) {
	const [context, setContext]   = useState('');
	const [toEmail, setToEmail]   = useState(lead.email || '');
	const [draftEmail, { isLoading: drafting }]   = useDraftEmailMutation();
	const [updateLead, { isLoading: updating }]   = useUpdateLeadMutation();
	const [sendEmail,  { isLoading: sending }]    = useSendEmailMutation();

	const hasDraft = lead.emailStatus !== 'none' && lead.generatedEmail?.subject;

	const handleDraft = async () => {
		try {
			await draftEmail({ id: lead._id, context }).unwrap();
			toast.success('Email drafted');
		} catch {
			toast.error('Failed to draft email');
		}
	};

	const handleSend = async () => {
		if (!toEmail.trim()) { toast.error('Enter a recipient email address'); return; }
		try {
			await sendEmail({ id: lead._id, to: toEmail.trim() }).unwrap();
			toast.success('Email sent successfully');
		} catch (e: any) {
			toast.error(e?.data?.message || 'Failed to send email');
		}
	};

	const handleMarkSent = async () => {
		try {
			await updateLead({ id: lead._id, body: { emailStatus: 'sent' } }).unwrap();
			toast.success('Marked as sent');
		} catch {
			toast.error('Update failed');
		}
	};

	const handleCopy = () => {
		if (!lead.generatedEmail) return;
		const text = `Subject: ${lead.generatedEmail.subject}\n\n${lead.generatedEmail.body}`;
		navigator.clipboard.writeText(text);
		toast.success('Copied to clipboard');
	};

	return (
		<div className="space-y-4">
			<div className="space-y-2">
				<label className="text-sm text-gray-600">
					Optional context (e.g. &quot;I sell restaurant POS systems&quot;)
				</label>
				<textarea
					className="w-full border border-gray-200 rounded-lg p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
					rows={3}
					placeholder="Describe your product or service to personalize the email..."
					value={context}
					onChange={(e) => setContext(e.target.value)}
				/>
				<Button onClick={handleDraft} disabled={drafting}>
					{drafting ? 'Drafting...' : hasDraft ? 'Redraft with AI' : 'Draft Email with AI'}
				</Button>
			</div>

			{hasDraft && lead.generatedEmail && (
				<div className="border border-gray-200 rounded-lg p-4 bg-gray-50 space-y-3">
					<div>
						<p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Subject</p>
						<p className="font-medium text-sm">{lead.generatedEmail.subject}</p>
					</div>
					<div>
						<p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Body</p>
						<pre className="text-sm whitespace-pre-wrap font-sans text-gray-700 leading-relaxed">
							{lead.generatedEmail.body}
						</pre>
					</div>

					{/* Send section */}
					<div className="pt-2 border-t border-gray-200 space-y-2">
						<p className="text-xs text-gray-400 uppercase tracking-wide">Send via SMTP</p>
						<div className="flex gap-2">
							<input
								type="email"
								value={toEmail}
								onChange={(e) => setToEmail(e.target.value)}
								placeholder="recipient@example.com"
								className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
							/>
							<Button size="sm" onClick={handleSend} disabled={sending} className="gap-1.5">
								<Send size={13} />
								{sending ? 'Sending...' : 'Send'}
							</Button>
						</div>
					</div>

					<div className="flex gap-2 pt-1">
						<Button size="sm" variant="outline" onClick={handleCopy}>
							Copy
						</Button>
						{lead.emailStatus !== 'sent' && (
							<Button size="sm" variant="outline" onClick={handleMarkSent} disabled={updating}>
								{updating ? 'Updating...' : 'Mark as Sent'}
							</Button>
						)}
						{lead.emailStatus === 'sent' && (
							<span className="text-green-600 text-sm font-medium flex items-center">
								✓ Sent
							</span>
						)}
					</div>
				</div>
			)}
		</div>
	);
}
