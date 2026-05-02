import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import * as amplify from "@aws-cdk/aws-amplify-alpha";
import { aws_codebuild as codebuild } from "aws-cdk-lib";
// import * as sqs from "aws-cdk-lib/aws-sqs";

export class PortfolioInfrastructureStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Amplify Application
    const amplifyApp = new amplify.App(this, "PortfolioApplication", {
      appName: "Portfolio",

      // Connect to my GitHub repo
      sourceCodeProvider: new amplify.GitHubSourceCodeProvider({
        owner: "artemsaitov",
        repository: "portfolio-personal-website",
        oauthToken: cdk.SecretValue.secretsManager("github-token"),
      }),

      // Build Specification
      buildSpec: codebuild.BuildSpec.fromObjectToYaml({
        version: 1,
        frontend: {
          phases: {
            preBuild: {
              commands: [
                'echo "starting this build"',
                "npm ci",
              ],
            },
            build: {
              commands: [
                'echo "building our nextjs app..."',
                "npm run build",
                'echo "build is completed"',
              ],
            },
          },
          artifacts: {
            baseDirectory: "out",
            files: ["**/*"],
          },
          cache: {
            paths: [
              "node_modules/**/*",
              ".next/cache/**/*",
            ],
          },
        },
      }),
    });

    amplifyApp.addBranch("main", {
      autoBuild: true,
    });
  }
}