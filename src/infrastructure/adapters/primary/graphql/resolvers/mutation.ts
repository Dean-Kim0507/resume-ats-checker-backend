import { GraphQLContext } from '../context';
import { TailorResumeInput } from '../../../../../domain/ports/input/ITailorResumeUseCase';
import { GetATSScoreInput } from '../../../../../domain/ports/input/IGetATSScoreUseCase';

export const mutationResolvers = {
  Mutation: {
    tailorResume: (
      _: unknown,
      { input }: { input: TailorResumeInput },
      ctx: GraphQLContext,
    ) => ctx.tailorResumeUseCase.execute(input),

    getATSScore: (
      _: unknown,
      { input }: { input: GetATSScoreInput },
      ctx: GraphQLContext,
    ) => ctx.getATSScoreUseCase.execute(input),
  },
};
