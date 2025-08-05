import { mConStr0, mConStr1, UTxO } from "@meshsdk/common/dist"
import { blockchainProvider, createCollateral, getPrecedentDatum, getTxBuilder, owner_wallet, scriptAddr, scriptCbor } from "./common"
import { MeshWallet } from "@meshsdk/wallet/dist"
import { deserializeAddress } from "@meshsdk/core/dist"

/**
 * @notice Cette fonction permet d'ajouter un candidat à l'election
 * @param utxo UTxO de la transaction précedente à l'adresse du smart contract
 */
export async function addCandidat(utxo: UTxO) {
    const utxos = await owner_wallet.getUtxos()

    let collateral = await owner_wallet.getCollateral()
    if (collateral.length == 0) await createCollateral()

    collateral = await owner_wallet.getCollateral()
    console.log({ collateral })
    let collateralGot = collateral[0]
    let collateralInput = collateralGot.input
    let collateralOutput = collateralGot.output

    const candidat_private_key = MeshWallet.brew(true)
    console.log({ candidat_private_key });

    const candidat_wallet = new MeshWallet({
        networkId: 0,
        fetcher: blockchainProvider,
        submitter: blockchainProvider,
        key: {
            type: "root",
            bech32: candidat_private_key.toString()
        }
    })
    const candidat_address = (await candidat_wallet.getUnusedAddresses())[0]
    console.log({ candidat_address })
    //if (!candidat_wallet.addresses.baseAddressBech32) throw new Error("des")
    console.log(candidat_wallet.addresses.baseAddressBech32?.toString())
    const key = deserializeAddress(
        //@ts-ignore
        candidat_wallet.addresses.baseAddressBech32?.toString()
    )
    console.log({ key });


    const txBuilder = await getTxBuilder()
    const datum = await getPrecedentDatum(utxo)
    let participants: Array<any> = datum.fields[0].list

    console.log({ participants });
    participants = getParticipantsAddressesFromDatum(participants, candidat_address)
    const period = datum.fields[1].int
    const amount = datum.fields[2].int
    //idElection -> addresse de ceux qui ont votés
    const votants = datum.fields[3].list
    const launched = datum.fields[4].int

    console.log({ participants }, { period }, { amount }, { votants }, { launched });
    if (!owner_wallet.addresses.baseAddressBech32) throw new Error("address")
    const tx = await txBuilder
        .spendingPlutusScriptV3()
        .txIn(
            utxo.input.txHash,
            utxo.input.outputIndex,
            utxo.output.amount,
            scriptAddr
        )
        .txOut(scriptAddr, utxo.output.amount)
        .txInScript(scriptCbor)
        .spendingReferenceTxInInlineDatumPresent()
        .txInRedeemerValue(mConStr1([candidat_address]))
        .txOutInlineDatumValue(mConStr0([participants, period, amount, votants, launched]))
        .txInCollateral(
            collateralInput.txHash,
            collateralInput.outputIndex,
            collateralOutput.amount,
            collateralOutput.address
        )
        .changeAddress(owner_wallet.addresses.baseAddressBech32)
        .selectUtxosFrom(utxos)
        .complete()

    const txSigned = await owner_wallet.signTx(tx)
    try {
        const txHash = await owner_wallet.submitTx(txSigned)
        console.log({ txHash });
    } catch (error) {
        console.log(error)
    }

}

function getParticipantsAddressesFromDatum(participants: Array<any>, newCandidatAddress: string) {
    let participantsNewDatum = []
    for (let i = 0; i < participants.length; i++) {
        let bytesAddress = participants[i].bytes
        const addr = Buffer.from(bytesAddress, "hex").toString("utf8");
        console.log({ addr });
        participantsNewDatum.push(addr)

    }
    participantsNewDatum.push(newCandidatAddress)
    return participantsNewDatum
}