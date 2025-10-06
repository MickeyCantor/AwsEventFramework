export type _State<S, C> = { state: S; config: C };
export type _StateMethod<S, C> = (this: _State<S, C>) => Promise<S>;
export type _ErrorMethod<S, C, E> = (this: _State<S, C>, error: Error) => Promise<E>;
export type _ReturnMethod<S, C, R> = (this: _State<S, C>) => Promise<R>;