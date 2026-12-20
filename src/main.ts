import * as core from '@actions/core'
import {context, getOctokit} from '@actions/github'
import {getTeamData} from './get-team-data'
import {synchronizeTeamData} from './sync'
import {TeamData} from './team-data'

async function run(): Promise<void> {
  try {
    const token = core.getInput('token')
    const teamDataPath = core.getInput('team-data-path')
    const teamNamePrefix = core.getInput('prefix-teams-with')

    const client = getOctokit(token).rest
    const org = context.repo.owner

    core.debug('Fetching authenticated user')
    const authenticatedUserResponse = await client.users.getAuthenticated()
    const authenticatedUser = authenticatedUserResponse.data.login
    core.debug(`GitHub client is authenticated as ${authenticatedUser}`)

    core.debug(`Fetching team data from ${teamDataPath}`)
    const teams: TeamData = await getTeamData(client, teamDataPath)

    core.debug(`teams: ${JSON.stringify(teams)}`)

    await synchronizeTeamData(client, org, authenticatedUser, teams, teamNamePrefix)
  } catch (error) {
    const message = error instanceof Error ? error : String(error)
    core.error(message)
    core.setFailed(message instanceof Error ? message.message : message)
  }
}

run()
