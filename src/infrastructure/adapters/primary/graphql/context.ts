import { ITailorResumeUseCase } from '../../../../domain/ports/input/ITailorResumeUseCase';
import { IGetATSScoreUseCase } from '../../../../domain/ports/input/IGetATSScoreUseCase';

export interface GraphQLContext {
  tailorResumeUseCase: ITailorResumeUseCase;
  getATSScoreUseCase: IGetATSScoreUseCase;
}
