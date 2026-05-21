import 'reflect-metadata';
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { json } from 'body-parser';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { typeDefs } from './infrastructure/adapters/primary/graphql/schema/typeDefs';
import { resolvers } from './infrastructure/adapters/primary/graphql/resolvers';
import { createUploadRouter } from './infrastructure/adapters/primary/rest/uploadRouter';
import { getEnv } from './infrastructure/config/env';
import { configureContainer, resolveContainer } from './infrastructure/config/container';
import { GraphQLContext } from './infrastructure/adapters/primary/graphql/context';

async function main() {
  const env = getEnv();
  configureContainer(env);
  const { uploadBaseFilesUseCase, tailorResumeUseCase, getATSScoreUseCase } = resolveContainer();

  const app = express();
  app.use(cors());

  // REST upload endpoint — must come before body-parser (multer handles its own body)
  app.use('/api', createUploadRouter(uploadBaseFilesUseCase));

  // Apollo GraphQL
  const server = new ApolloServer<GraphQLContext>({ typeDefs, resolvers });
  await server.start();

  app.use(
    '/graphql',
    json(),
    expressMiddleware(server, {
      context: async () => ({
        tailorResumeUseCase,
        getATSScoreUseCase,
      }),
    }),
  );

  app.listen(env.PORT, () => {
    console.log(`Server running on http://localhost:${env.PORT}`);
    console.log(`  GraphQL:  http://localhost:${env.PORT}/graphql`);
    console.log(`  Upload:   POST http://localhost:${env.PORT}/api/upload`);
  });
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
