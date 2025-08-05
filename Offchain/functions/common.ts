import { MeshTxBuilder, applyParamsToScript, serializePlutusScript, BlockfrostProvider, MeshWallet, deserializeDatum, UTxO } from "@meshsdk/core"
import fs from "fs"
const blueprint = JSON.parse(fs.readFileSync("./build/plutus.json").toString())


const projectId = process.env.PROJETCID
if (!projectId) throw new Error("projectid")
export const blockchainProvider = new BlockfrostProvider(projectId)
const seed = process.env.SEED
if (!seed) throw new Error("seed")
//Code Cbor du smart contract
export const scriptCbor = applyParamsToScript(blueprint.validators[0].compiledCode, [])

//Addresse du smart contract
export const scriptAddr = serializePlutusScript(
    { code: scriptCbor, version: "V3" },
    undefined,
    0
).address
//Montant d'ADA à envoyer lors des transactions avec le smart contract
export const assets = [
    {
        unit: "lovelace",
        quantity: "5000000"
    }
]
//Portefeuille pour soumettre les transactions sur la blockchain
export const owner_wallet = new MeshWallet({
    networkId: 0,
    fetcher: blockchainProvider,
    submitter: blockchainProvider,
    key: {
        type: "mnemonic",
        words: seed.split(" ")
    }
})
//Constructeur des transactions
export async function getTxBuilder() {
    return new MeshTxBuilder({
        fetcher: blockchainProvider,
        submitter: blockchainProvider,
        verbose: true
    })
}
//Recuperer l'UTxO par son hash
export async function getUtxosByHash(txHash: string) {
    const utxo = await blockchainProvider.fetchUTxOs(txHash)
    if (utxo.length == 0) throw new Error("fetcherror")
    console.log(utxo[0]);
    return utxo[0]

}
//Recuperer le datum de la dernière transaction avec l'adresse du script
export async function getPrecedentDatum(utxo: UTxO) {
    if (!utxo.output.plutusData) throw new Error("data")
    const datum = deserializeDatum(utxo.output.plutusData)
    return datum

}
//Recupérer le dernier UTxO à l'adresse du script
export async function getUtxosAtScript() {
    const utxos = await blockchainProvider.fetchAddressUTxOs(scriptAddr);
    console.log(utxos);
    return utxos[utxos.length - 1]
}
//Creation du collateral pour l'interaction avec le smart contract
export async function createCollateral() {
    await owner_wallet.createCollateral()
}
//Renvoyer le datum d'une  manière comprehensible par l'être humain
export function deserializeVoteDatum(datum: any) {
    let participants = datum.fields[0].list

    console.log({ participants });
    participants = getDesarializeDatum(participants)
    const period = datum.fields[1].int
    const amount = datum.fields[2].int
    //idElection -> addresse de ceux qui ont votés
    let votants = datum.fields[3].list
    votants = getDesarializeDatum(votants)
    const launched = datum.fields[4].int
    return { participants, period, amount, votants, launched }
}
//Recuperer les adresses des champs participants et votants sous forme de tableaux d'adresses Bech32
export function getDesarializeDatum(arrayData: any) {
    let datum = []

    for (let i = 0; i < arrayData.length; i++) {
        let bytesAddress = arrayData[i].bytes
        const addr = Buffer.from(bytesAddress, "hex").toString("utf8");
        console.log({ addr });
        datum.push(addr)

    }
    return datum
}