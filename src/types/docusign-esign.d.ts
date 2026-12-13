declare module 'docusign-esign' {
  class ApiClient {
    constructor();
    setBasePath(basePath: string): void;
    addDefaultHeader(key: string, value: string): void;
    requestJWTUserToken(
      clientId: string,
      userId: string,
      scopes: string[],
      privateKey: string,
      expiresIn: number
    ): Promise<{
      body: {
        access_token: string;
        expires_in?: number;
        token_type?: string;
      };
    }>;
  }

  class EnvelopesApi {
    constructor(apiClient: ApiClient);
    createEnvelope(
      accountId: string,
      opts: { envelopeDefinition: EnvelopeDefinition }
    ): Promise<{ envelopeId?: string }>;
    createRecipientView(
      accountId: string,
      envelopeId: string,
      opts: { recipientViewRequest: RecipientViewRequest }
    ): Promise<{ url?: string }>;
  }

  interface Document {
    documentBase64: string;
    name: string;
    fileExtension: string;
    documentId: string;
  }

  interface Signer {
    email: string;
    name: string;
    recipientId: string;
    routingOrder?: string;
    clientUserId?: string;
    tabs?: {
      signHereTabs?: SignHere[];
      dateSignedTabs?: DateSigned[];
      [key: string]: any;
    };
  }

  interface SignHere {
    anchorString?: string;
    anchorUnits?: string;
    anchorXOffset?: string;
    anchorYOffset?: string;
    xPosition?: string;
    yPosition?: string;
    documentId?: string;
    pageNumber?: string;
  }

  interface DateSigned {
    anchorString?: string;
    anchorUnits?: string;
    anchorXOffset?: string;
    anchorYOffset?: string;
    xPosition?: string;
    yPosition?: string;
    documentId?: string;
    pageNumber?: string;
  }

  interface EnvelopeDefinition {
    emailSubject: string;
    documents: Document[];
    recipients: { signers: Signer[] };
    status: 'sent' | 'created' | 'draft';
    eventNotification?: EventNotification;
  }

  interface EventNotification {
    url: string;
    loggingEnabled: string;
    requireAcknowledgment: string;
    useSoapInterface: string;
    includeCertificateWithSoap: string;
    signMessageWithX509Cert: string;
    includeDocuments: string;
    envelopeEvents?: Array<{ envelopeEventStatusCode: string; includeDocuments: string }>;
    recipientEvents?: Array<{ recipientEventStatusCode: string; includeDocuments: string }>;
  }

  interface RecipientViewRequest {
    clientUserId?: string;
    authenticationMethod: string;
    userName: string;
    email: string;
    returnUrl: string;
    pingFrequency?: string;
    pingUrl?: string;
  }
}
