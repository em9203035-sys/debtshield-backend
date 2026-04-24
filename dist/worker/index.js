async function main() {
    console.log("Worker started");
}
main().catch((error) => {
    console.error(error);
    process.exit(1);
});
export {};
