// The browser distribution has no separate types; reuse the public API types.
declare module '*alasql/dist/alasql.min.js' {
  import alasql from 'alasql';
  export default alasql;
}