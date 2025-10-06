import { EventState } from '../src';
import { _StateMethod } from '../src/types';

describe('EventState', () => {
  type State = { count: number };
  type Config = { incrementBy: number };
  type ErrorObject = { error: string };
  type ReturnObject = { finalCount: number };

  const initialState: State = { count: 0 };
  const stateConfig: Config = { incrementBy: 2 };

  const errorHandler = async function (this: { state: State; config: Config }, error: Error): Promise<ErrorObject> {
    return { error: `Error occurred: ${error.message}` };
  };

  const returnHandler = async function (this: { state: State; config: Config }): Promise<ReturnObject> {
    return { finalCount: this.state.count };
  };

  it('should process state methods and return final state', async () => {
    const stateMethods: _StateMethod<State, Config>[] = [
      async function (this: { state: State; config: Config }): Promise<State> {
        return { count: this.state.count + this.config.incrementBy };
      },
      async function (this: { state: State; config: Config }): Promise<State> {
        return { count: this.state.count * 3 };
      },
    ];

    const eventState = new EventState<State, Config, ErrorObject, ReturnObject>(
      initialState,
      stateConfig,
      stateMethods,
      errorHandler,
      returnHandler,
    );

    const result = await eventState.run();
    expect(result).toEqual({ finalCount: 6 }); // (0 + 2) * 3 = 6
  });

  it('should handle errors in state methods', async () => {
    const stateMethods: _StateMethod<State, Config>[] = [
      async function (this: { state: State; config: Config }): Promise<State> {
        return { count: this.state.count + this.config.incrementBy };
      },
      async function (this: { state: State; config: Config }): Promise<State> {
        throw new Error('Test error');
      },
    ];

    const eventState = new EventState<State, Config, ErrorObject, ReturnObject>(
      initialState,
      stateConfig,
      stateMethods,
      errorHandler,
      returnHandler,
    );

    const result = await eventState.run();
    expect(result).toEqual({ error: 'Error occurred: Test error' });
  });

  it('should handle empty state methods array', async () => {
    const stateMethods: _StateMethod<State, Config>[] = [];

    const eventState = new EventState<State, Config, ErrorObject, ReturnObject>(
      initialState,
      stateConfig,
      stateMethods,
      errorHandler,
      returnHandler,
    );

    const result = await eventState.run();
    expect(result).toEqual({ finalCount: 0 }); // Initial state remains unchanged
  });

  it('should not continue after an error', async () => {
    let calledAfterError = false;
    const stateMethods: _StateMethod<State, Config>[] = [
      async function (this: { state: State; config: Config }): Promise<State> {
        return { count: this.state.count + this.config.incrementBy };
      },
      async function (this: { state: State; config: Config }): Promise<State> {
        throw new Error('Test error');
      },
      async function (this: { state: State; config: Config }): Promise<State> {
        // This method should not be called
        calledAfterError = true;
        return { count: this.state.count * 3 };
      },
    ];

    const eventState = new EventState<State, Config, ErrorObject, ReturnObject>(
      initialState,
      stateConfig,
      stateMethods,
      errorHandler,
      returnHandler,
    );

    const result = await eventState.run();
    expect(result).toEqual({ error: 'Error occurred: Test error' });
    expect(calledAfterError).toBe(false);
  });
});