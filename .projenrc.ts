import { javascript, awscdk, typescript } from 'projen';
const project = new awscdk.AwsCdkConstructLibrary({
  author: 'Brad Nowacki',
  authorAddress: 'BradNowacki@gmail.com',
  cdkVersion: '2.216.0',
  repositoryUrl: 'https://github.com/MickeyCantor/AwsEventFramework.git',
  defaultReleaseBranch: 'main',
  name: 'AwsEventFramework',
  projenrcTs: true,
  packageManager: javascript.NodePackageManager.YARN_BERRY,
  yarnBerryOptions: {
    version: '4.0.1',
    zeroInstalls: false,
    yarnRcOptions: {
      nodeLinker: javascript.YarnNodeLinker.NODE_MODULES,
    },
  },
  docgen: false,
  // deps: [],                /* Runtime dependencies of this module. */
  // description: undefined,  /* The description is just a string that helps people understand the purpose of the package. */
  // devDeps: [],             /* Build dependencies for this module. */
  // packageName: undefined,  /* The "name" in package.json. */
});

project.gitignore.addPatterns('**/*compile-cache*/**', '**/jest-rs/**');


project.package.addField('workspaces', [
  'dispatcher-lambda',
  'event-state'
]);

project.synth();

const eventState = new typescript.TypeScriptProject({
  name: 'event-state',
  defaultReleaseBranch: 'main',
  outdir: './event-state',
  parent: project,
  packageManager: javascript.NodePackageManager.YARN_BERRY,
});
eventState.synth();


const dispatcherLambda = new typescript.TypeScriptProject({
  name: 'dispatcher-lambda',
  defaultReleaseBranch: 'main',
  outdir: './dispatcher-lambda',
  parent: project,
  packageManager: javascript.NodePackageManager.YARN_BERRY,
});
dispatcherLambda.addDeps('event-state@workspace:*');
dispatcherLambda.synth();