// The docs page template: addon-docs renders doc blocks and MDX itself, whatever the framework of the stories
declare module '*.mdx' {
  const page: (props: Record<string, unknown>) => unknown;
  export default page;
}
