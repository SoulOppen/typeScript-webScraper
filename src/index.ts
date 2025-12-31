const args = process.argv.slice(2)
if (args.length < 1) {
    console.error('Muy poco argumentos')
    process.exit(1)
}
if (args.length > 1) {
    console.error('Muchos  argumentos')
    process.exit(1)
}
console.log(`El web crawlwer para la pagina "${args[0]}" esta iniciando`)