export const typeDefs = `#graphql
  type Query {
    health: String!
  }

  type Mutation {
    tailorResume(input: TailorResumeInput!): TailoredApplication!
    getATSScore(input: ATSScoreInput!): ATSScore!
  }

  input TailorResumeInput {
    sessionId: ID!
    jobPosting: String!
    companyName: String!
    jobTitle: String!
  }

  type TailoredApplication {
    tailoredResume: String!
    tailoredCoverLetter: String!
    resumeDownloadUrl: String!
    coverLetterDownloadUrl: String!
    urlExpiresAt: String!
  }

  input ATSScoreInput {
    sessionId: ID!
    jobPosting: String!
    companyName: String!
    jobTitle: String!
  }

  type ATSScore {
    baseScore: Int!
    tailoredScore: Int!
    keywords: [KeywordMatch!]!
  }

  type KeywordMatch {
    keyword: String!
    matched: Boolean!
    weight: KeywordWeight!
  }

  enum KeywordWeight {
    CRITICAL
    IMPORTANT
    SUPPORTING
  }
`;
