import { handleInquiry } from '../inquiry-core/handler';

interface FlexWrapInquiryBindings {
  TURNSTILE_SECRET_KEY?: string;
  TURNSTILE_HOSTNAME?: string;
  RESEND_API_KEY?: string;
  INQUIRY_FROM?: string;
  INQUIRY_TO?: string;
}

export default {
  fetch(request: Request, bindings: FlexWrapInquiryBindings): Promise<Response> {
    return handleInquiry(request, {
      turnstileSecret: bindings.TURNSTILE_SECRET_KEY,
      turnstileHostname: bindings.TURNSTILE_HOSTNAME,
      resendApiKey: bindings.RESEND_API_KEY,
      sender: bindings.INQUIRY_FROM,
      recipient: bindings.INQUIRY_TO,
      subject: 'FlexWrap Solution website inquiry',
    });
  },
};
