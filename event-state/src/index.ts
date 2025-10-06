import { _StateMethod, _ErrorMethod, _ReturnMethod } from './types';

export class EventState<State extends object, StateConfig, ErrorObject, ReturnObject> {
  private state!: State;
  private config!: StateConfig;
  private stateMethods: _StateMethod<State, StateConfig>[];
  private errorHandler: _ErrorMethod<State, StateConfig, ErrorObject>;
  private returnHandler: _ReturnMethod<State, StateConfig, ReturnObject>;

  constructor(
    initialState: State,
    stateConfig: StateConfig,
    stateMethods: _StateMethod<State, StateConfig>[],
    errorHandler: _ErrorMethod<State, StateConfig, ErrorObject>,
    returnHandler: _ReturnMethod<State, StateConfig, ReturnObject>,
  ) {
    this.state = initialState;
    this.config = stateConfig;
    this.stateMethods = stateMethods;
    this.errorHandler = errorHandler;
    this.returnHandler = returnHandler;
  }

  public async run(): Promise<ReturnObject | ErrorObject> {
    try {
      for (const method of this.stateMethods) {
        this.state = await method.call({ state: this.state, config: this.config });
      }
      return await this.returnHandler.call({ state: this.state, config: this.config });
    } catch (error) {
      return this.errorHandler.call({ state: this.state, config: this.config }, error as Error);
    }
  }
}